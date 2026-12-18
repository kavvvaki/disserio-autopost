(function(){try{
/* Подсказка языка только на главной и /3d/. Порядок (решение D-P0-3):
   1) явный выбор посетителя (клик по ссылке языка) — навсегда, без редиректов;
   2) языки браузера (navigator.languages = Accept-Language) — первый, для которого есть версия страницы;
      исключение: английский интерфейс у человека из СНГ, у которого в списке есть ru/kk, — берём ru/kk;
   3) часовой пояс — только если языки браузера ничего не дали.
   Редирект только на версии, которые реально собираются генератором (списки ниже); роботов не трогаем. */
var p=location.pathname,is3=p==="/3d/",isH=p==="/";
document.addEventListener("click",function(e){var a=e.target.closest&&e.target.closest("a[hreflang]");if(a){try{localStorage.setItem("lg_set","1")}catch(x){}}});
if(!is3&&!isH)return;
if(/bot|crawl|spider|slurp|yandex|google|bing|baidu|facebookexternalhit|lighthouse|headless|preview/i.test(navigator.userAgent))return;
try{if(localStorage.getItem("lg_set"))return}catch(e){}
if(document.referrer&&document.referrer.indexOf(location.host)>-1)return;
var HAVE=isH?["ru","kk","en"]:"ru en kk zh hi es ar fr pt bn ur id de ja tr vi ko it th pl fa nl".split(" ");
var tz="";try{tz=Intl.DateTimeFormat().resolvedOptions().timeZone||""}catch(e){}
var CIS=/^(Asia\/(Almaty|Aqtobe|Aqtau|Atyrau|Oral|Qostanay|Qyzylorda|Yekaterinburg|Omsk|Novosibirsk|Krasnoyarsk|Irkutsk|Yakutsk|Vladivostok|Magadan|Kamchatka|Sakhalin|Barnaul|Tomsk|Novokuznetsk|Chita|Khandyga|Srednekolymsk|Anadyr|Bishkek|Tashkent|Samarkand|Dushanbe|Ashgabat|Yerevan|Baku|Tbilisi)|Europe\/(Moscow|Kaliningrad|Samara|Volgograd|Saratov|Astrakhan|Ulyanovsk|Kirov|Minsk|Kiev|Kyiv|Simferopol|Chisinau))$/.test(tz);
var ls=(navigator.languages&&navigator.languages.length?navigator.languages:[navigator.language||""]).map(function(l){return String(l).toLowerCase().split("-")[0]});
var t="";
for(var i=0;i<ls.length;i++){if(HAVE.indexOf(ls[i])>-1){t=ls[i];break}}
if(t==="en"&&CIS){for(var j=0;j<ls.length;j++){if(ls[j]==="ru"||ls[j]==="kk"){t=ls[j];break}}}
if(!t)t=CIS?"ru":"en";
if(t==="ru"||HAVE.indexOf(t)<0)return;
location.replace(is3?"/"+t+"/3d/":"/"+t+"/");
}catch(e){}})();
