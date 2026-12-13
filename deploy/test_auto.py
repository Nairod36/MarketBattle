"""Local, offline tests. Run python3 -B -m unittest deploy.test_auto."""
import ast
import io
import json
import os
from pathlib import Path
import subprocess
import tarfile
import tempfile
import unittest
from unittest.mock import patch

from deploy import auto as a


class Deployment(unittest.TestCase):
    def setUp(self):
        tmp = tempfile.TemporaryDirectory(dir=os.getcwd())
        self.addCleanup(tmp.cleanup)
        self.base = Path(tmp.name)
        self.env = {"owner":"holder-id","addr":"192.0.2.22",
                    "domain":"example.duckdns.org","proxy":"caddy-id"}
        self.log = []
        self.head = "a"*40
        self.live = {"slot":"blue", "sha":"b"*40}
        (self.base / "environment.json").write_text(json.dumps(self.env))
        (self.base / "routes").mkdir()
        self.mocks = {}
        for key, value in {
            "STATE": self.base / "active.json", "BASE":self.base, "ROUTES":self.base / "routes"
        }.items():
            p = patch.object(a,key,value)
            p.start()
            self.addCleanup(p.stop)
        for key in ("docker","inspect","exists","volume","migrate","probe","launch",
                    "configure","environment","build","revision","owned"):
            p = patch.object(a,key)
            f = p.start()
            self.addCleanup(p.stop)
            self.mocks[key] = f
            f.side_effect = self.record(key)
        self.mocks["environment"].side_effect = lambda:self.env
        self.mocks["revision"].side_effect = lambda:self.head
        self.mocks["build"].side_effect = lambda sha:"img"
        self.mocks["owned"].side_effect = lambda name,env: {"State":{"Running": True}}
        self.mocks["inspect"].side_effect = lambda name: {"State":{"Running": True}}
        self.mocks["exists"].side_effect = lambda name:False

    def record(self,name):
        def stub(*args,**kwargs):
            self.log.append((name,*args))
        return stub

    def current(self):
        return json.loads(a.STATE.read_text())

    def running(self):
        a.STATE.write_text(json.dumps(self.live))

    def test_bashless_migration_only_once(self):
        a.update()
        self.assertEqual([e[0] for e in self.log],
            ["volume","probe","docker","migrate","launch","probe","configure","probe"])
        self.assertEqual(self.log[2][-1], "marketbattle-https")
        self.assertEqual(self.current(),dict(slot="blue",sha=self.head))
        self.log.clear()
        a.update()
        self.assertEqual(self.log,[])
        self.assertEqual(self.mocks["build"].call_count,1)

    def test_fast_push_discards_stale_build(self):
        self.running()
        self.mocks["revision"].side_effect=[self.head,"c"*40]
        a.update()
        self.assertEqual(self.current(),self.live)
        self.assertFalse(self.log)

    def test_bad_build_never_stops_live_game(self):
        self.running()
        self.mocks["build"].side_effect=RuntimeError("failed")
        with self.assertRaises(RuntimeError):
            a.update()
        self.assertEqual(self.current(),self.live)
        self.assertFalse(self.log)

    def test_repeated_build_errors_back_off_only_for_the_same_revision(self):
        self.running()
        self.mocks["build"].side_effect = RuntimeError("build")
        with self.assertRaises(RuntimeError):
            a.update()
        a.update()
        self.mocks["build"].assert_called_once()
        self.head = "c"*40
        self.mocks["build"].side_effect = lambda sha:"new-image"
        a.update()
        self.assertEqual(self.current()["sha"], self.head)

    def test_promote_green_and_keep_database(self):
        self.running()
        a.update()
        self.assertEqual(self.current(),dict(slot="green",sha=self.head))
        self.mocks["configure"].assert_called_once_with(self.env,"green")
        self.mocks["migrate"].assert_not_called()
        self.mocks["docker"].assert_not_called()

    def test_tls_failure_switches_back(self):
        self.running()
        self.mocks["probe"].side_effect=[None,RuntimeError("TLS"),None]
        with self.assertRaisesRegex(RuntimeError,"TLS"):
            a.update()
        self.assertEqual(self.current(),self.live)
        self.assertEqual([call[0][-1] for call in self.mocks["configure"].call_args_list],["green","blue"])
        self.assertFalse((self.base/"switching").exists())

    def test_migration_failure_restarts_original_proxy(self):
        self.mocks["migrate"].side_effect=RuntimeError("DB")
        self.mocks["inspect"].side_effect=[{"State":{"Running": True}},{"State":{"Running": False}}]
        with self.assertRaisesRegex(RuntimeError,"DB"):
            a.update()
        self.assertIn(("docker","start",a.ORIGINAL),self.log)
        self.assertFalse(a.STATE.exists())

    def test_interrupted_switch_restores_previous_before_next_poll(self):
        self.running()
        (self.base/"switching").write_text(self.head)
        self.head=self.live["sha"]
        a.update()
        self.mocks["configure"].assert_called_once_with(self.env,"blue")
        self.mocks["build"].assert_not_called()

    def test_modified_network_aborts(self):
        self.mocks["environment"].side_effect=lambda:{**self.env,"addr":"192.0.2.8"}
        with self.assertRaisesRegex(RuntimeError,"IPvlan"):
            a.update()
        self.mocks["build"].assert_not_called()
        self.assertFalse(self.log)


class Guards(unittest.TestCase):
    def test_pin_branch_and_validate_revision(self):
        with patch.object(a.shutil,"which",return_value="/usr/bin/git"),patch.object(a,"run") as run:
            run.return_value="a"*40+"\trefs/heads/main"
            self.assertEqual(a.revision(),"a"*40)
            self.assertIn("refs/heads/main",run.call_args[0])
            run.return_value="b"*40+"\trefs/heads/dev"
            with self.assertRaises(RuntimeError):
                a.revision()
        with patch.object(a.shutil,"which",return_value=None),patch.object(a,"run",return_value="not-a-sha"):
            with self.assertRaises(RuntimeError):
                a.revision()

    def test_archive_is_not_allowed_to_write_links_or_host_files(self):
        with tempfile.TemporaryDirectory(dir=os.getcwd()) as tmp:
            for path,mode in [("repo/game/../../evil",tarfile.REGTYPE),("repo/game/symlink",tarfile.SYMTYPE)]:
                archive=Path(tmp)/"in.tar.gz"
                entry=tarfile.TarInfo(path)
                entry.type=mode
                with tarfile.open(archive,"w:gz") as out:
                    out.addfile(entry,io.BytesIO(b""))
                with self.assertRaises(RuntimeError):
                    a.extract(archive,Path(tmp)/"context")

    def test_foreign_container_is_never_replaced(self):
        other={"Config":{"Labels":{}},"HostConfig":{"NetworkMode":"bridge"}}
        with patch.object(a,"exists",return_value=True),patch.object(a,"inspect",return_value=other),patch.object(a,"docker") as docker:
            with self.assertRaises(RuntimeError):
                a.launch({"owner":"holder-id"},"green","image","sha")
            docker.assert_not_called()

    def test_no_published_port_or_docker_mount_in_app(self):
        with patch.object(a,"exists",return_value=False),patch.object(a,"docker") as docker:
            a.launch({"owner":"holder-id"},"blue","image","sha")
            args=docker.call_args[0]
            self.assertIn("container:holder-id",args)
            self.assertIn("HOST=127.0.0.1",args)
            self.assertNotIn("/var/run/docker.sock"," ".join(args))
            self.assertNotIn("-p",args)

    def test_migration_requires_a_real_sqlite_file(self):
        with patch.object(a,"docker",return_value=b'not a database') as docker:
            with self.assertRaises(RuntimeError):
                a.migrate({"owner":"holder-id"})
            self.assertEqual(docker.call_count,1)

    def test_python38_and_probe_syntax(self):
        ast.parse(Path(a.__file__).read_text(),feature_version=(3,8))
        subprocess.run(["node","--check","-"],input=a.PROBE.encode(),check=True)
