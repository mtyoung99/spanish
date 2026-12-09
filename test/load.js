/* Loads the app's plain scripts into one context for the node tests. */
const fs=require('fs'),path=require('path'),vm=require('vm');
module.exports=function load(files){
  const ctx={console,setTimeout,clearTimeout,Date,Math,JSON,Map,Set,module:undefined};
  vm.createContext(ctx);
  for(const f of files){vm.runInContext(fs.readFileSync(path.join(__dirname,'..','js',f),'utf8')+'\n;this.__last=1;',ctx,{filename:f})}
  return ctx;
};
