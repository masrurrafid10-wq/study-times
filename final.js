/* v72: device-aware performance flags (no UI change) */
(function(){
  var d=document.documentElement;
  try{
    var mem=navigator.deviceMemory||4,cpu=navigator.hardwareConcurrency||4;
    var save=navigator.connection&&navigator.connection.saveData;
    if(mem<=3||cpu<=4||save)d.classList.add('rd-lite');
  }catch(e){}
  function vis(){d.classList.toggle('rd-bg',document.hidden)}
  document.addEventListener('visibilitychange',vis,{passive:true});vis();
})();
