// Simule un appareil rattaché à un compte (session expirée : aucun appel réseau).
// Sans compte, l'application ne garde rien : les suites qui vérifient la conservation des données en ont besoin.
const session=JSON.stringify({link:'test',uid:'test',email:'test@exemple.fr',access:null,refresh:null,exp:0,last:1});
export function avecCompte(browser){
  // La présentation de première visite est déjà vue : tests/welcome.mjs la vérifie à part.
  const seed=ctx=>ctx.addInitScript(s=>{try{localStorage.setItem('cb-bienvenue','1');if(!localStorage.getItem('cb-account'))localStorage.setItem('cb-account',s);}catch{}},session);
  const context=browser.newContext.bind(browser),page=browser.newPage.bind(browser);
  browser.newContext=async o=>{const c=await context(o);await seed(c);return c;};
  browser.newPage=async o=>{const p=await page(o);await seed(p.context());return p;};
  return browser;
}
