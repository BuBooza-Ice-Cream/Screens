// While the store is closed for Christmas, each menu screen hands over to the Christmas wall, then takes back over.
// christmas-mode.json is a remote switch, checked every 8 seconds: {"showUntil":"<time>"} shows the wall early, until that time.
var XMAS={start:Date.parse('2026-12-24T17:30:00+11:00'),end:Date.parse('2026-12-26T10:30:00+11:00'),until:0,known:false,
  home:['screen-1.html','screen-2.html','canva-3.html'],
  on:function(){var n=Date.now();return (n>=XMAS.start&&n<XMAS.end)||n<XMAS.until},
  done:function(){return !XMAS.on()&&(XMAS.known||Date.now()>=XMAS.end)},
  poll:function(){var x=new XMLHttpRequest();x.open('GET','christmas-mode.json?t='+Date.now());x.timeout=6000;
    x.onload=function(){if(x.status!==200)return;try{XMAS.until=Date.parse(JSON.parse(x.responseText).showUntil)||0;XMAS.known=true}catch(e){}};x.send()},
  gate:function(s){function go(){if(XMAS.on())location.replace('christmas.html?s='+s+'&v=3')}go();setInterval(go,1000)}};
XMAS.poll();setInterval(XMAS.poll,8000);
