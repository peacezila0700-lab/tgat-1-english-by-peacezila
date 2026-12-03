/* applies the saved skin before first paint (see skins/skin.js) */
(function(){try{var s=localStorage.getItem('tgat1_skin_v1');if(s==='101')document.documentElement.setAttribute('data-skin',s);else if(s)localStorage.removeItem('tgat1_skin_v1') /* v52: skin 102 removed; anyone on it returns to Studio 103 */}catch(e){}})();
