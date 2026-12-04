export type Mode='football'|'blockball';
export function gameplayContent(lang:string):{ui:string[];hero:string[];intro:string[];fb:[string,string][];bb:[string,string][];labels:Record<string,string>};
export function gameplayFor(lang:string,mode:Mode):[string,string][];
export function gameplayModes(route:string):Mode[];
