import {createContext,useContext,useEffect,useState,type ReactNode} from 'react';
import {Globe} from 'lucide-react';
import {chooseLanguage,languageKey,locales,type Language} from './locale';

function initialLanguage(){
  if(typeof window==='undefined')return 'fr';
  let saved:string|null=null;
  try{saved=window.localStorage.getItem(languageKey);}catch{/* Storage is optional. */}
  return chooseLanguage(saved,window.navigator.language);
}
const Context=createContext({copy:locales.fr,select:(_lang:Language)=>{}});
export function LanguageProvider({children}:{children:ReactNode}){
  const [lang,setLang]=useState<Language>(initialLanguage);
  const copy=locales[lang];
  function select(next:Language){
    setLang(next);
    try{window.localStorage.setItem(languageKey,next);}catch{/* Keep the in-memory choice. */}
  }
  useEffect(()=>{
    document.documentElement.lang=lang;
    document.querySelector('meta[name="description"]')?.setAttribute('content',
      copy.t('Pars de 100 $ fictifs, joue cinq séances en partie rapide ou défie un ami.'));
  },[lang,copy]);
  return <Context.Provider value={{copy,select}}>{children}</Context.Provider>;
}
export function useLocale(){return useContext(Context).copy;}

export function LanguageSwitch(){
  const {copy,select}=useContext(Context);
  const target=copy.lang==='fr'?'en':'fr';
  const label=target==='en'?'Switch to English':'Passer en français';
  return <button className="language-switch" lang={target} aria-label={label} title={label} onClick={()=>select(target)}>
    <Globe size={16} aria-hidden="true"/>{target.toUpperCase()}
  </button>;
}
export function LanguageOptions(){
  const {copy,select}=useContext(Context);
  return <div className="language-options" role="group" aria-label={copy.t('Langue')}>
    <span><Globe size={18}/>{copy.t('Langue')}</span>
    <button lang="fr" aria-pressed={copy.lang==='fr'} onClick={()=>select('fr')}>Français</button>
    <button lang="en" aria-pressed={copy.lang==='en'} onClick={()=>select('en')}>English</button>
  </div>;
}
