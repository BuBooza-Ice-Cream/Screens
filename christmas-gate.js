// While the store is closed for Christmas, each menu screen hands over to the Christmas wall, then takes back over.
var XMAS={start:Date.parse('2026-12-24T17:30:00+11:00'),end:Date.parse('2026-12-26T10:30:00+11:00'),
  home:['screen-1.html','screen-2.html','canva-3.html'],
  on:function(){var n=Date.now();return n>=XMAS.start&&n<XMAS.end},
  gate:function(s){function go(){if(XMAS.on())location.replace('christmas.html?s='+s)}go();setInterval(go,1000)}};
