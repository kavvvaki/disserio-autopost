(function(){try{
var p=location.pathname,is3=p==="/3d/",isH=p==="/";
document.addEventListener("click",function(e){var a=e.target.closest&&e.target.closest("a[hreflang]");if(a){try{localStorage.setItem("lg_set","1")}catch(x){}}});
if(!is3&&!isH)return;
if(/bot|crawl|spider|slurp|yandex|google|bing|baidu|facebookexternalhit|lighthouse|headless|preview/i.test(navigator.userAgent))return;
if(localStorage.getItem("lg_set"))return;
if(document.referrer&&document.referrer.indexOf(location.host)>-1)return;
var tz="";try{tz=Intl.DateTimeFormat().resolvedOptions().timeZone||""}catch(e){}
var RU=/^(Asia\/(Almaty|Aqtobe|Aqtau|Atyrau|Oral|Qostanay|Qyzylorda|Yekaterinburg|Omsk|Novosibirsk|Krasnoyarsk|Irkutsk|Yakutsk|Vladivostok|Magadan|Kamchatka|Sakhalin|Barnaul|Tomsk|Novokuznetsk|Chita|Khandyga|Srednekolymsk|Anadyr|Bishkek|Tashkent|Samarkand|Dushanbe|Ashgabat|Yerevan|Baku|Tbilisi)|Europe\/(Moscow|Kaliningrad|Samara|Volgograd|Saratov|Astrakhan|Ulyanovsk|Kirov|Minsk|Kiev|Kyiv|Simferopol|Chisinau))$/;
var ALL="en kk zh hi es ar fr pt bn ur id de ja tr vi ko it th pl fa nl".split(" ");
var t="en";
if(RU.test(tz))t="ru";else{var ls=(navigator.languages&&navigator.languages.length?navigator.languages:[navigator.language||"en"]);
for(var i=0;i<ls.length;i++){var l=String(ls[i]).toLowerCase().split("-")[0];if(l==="ru"){t="ru";break}if(ALL.indexOf(l)>-1){t=l;break}}}
if(t==="ru")return;
if(isH&&t!=="kk")t="en";
location.replace(is3?"/"+t+"/3d/":"/"+t+"/");
}catch(e){}})();
