// While the store is closed for New Year, each menu screen hands over to the New Year wall, then takes back over.
// newyear-mode.json is a remote switch, checked every 8 seconds: {"showUntil":"<time>"} shows the wall early, until that time.
var NYWALL={start:Date.parse('2026-12-31T17:30:00+11:00'),end:Date.parse('2027-01-02T10:00:00+11:00'),until:0,known:false,
  home:['screen-1.html','screen-2.html','canva-3.html'],
  on:function(){var n=Date.now();return (n>=NYWALL.start&&n<NYWALL.end)||n<NYWALL.until},
  done:function(){return !NYWALL.on()&&(NYWALL.known||Date.now()>=NYWALL.end)},
  poll:function(){var x=new XMLHttpRequest();x.open('GET','newyear-mode.json?t='+Date.now());x.timeout=6000;
    x.onload=function(){if(x.status!==200)return;try{NYWALL.until=Date.parse(JSON.parse(x.responseText).showUntil)||0;NYWALL.known=true}catch(e){}};x.send()},
  gate:function(s){function go(){if(NYWALL.on())location.replace('newyear.html?s='+s+'&v=1')}go();setInterval(go,1000)}};
NYWALL.poll();setInterval(NYWALL.poll,8000);
