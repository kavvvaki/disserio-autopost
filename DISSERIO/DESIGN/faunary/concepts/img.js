const C='https://upload.wikimedia.org/wikipedia/commons/thumb/';
window.IMG=new Proxy({},{get:(_,k)=>'img/'+k+'.jpg'});
document.querySelectorAll('[data-img]').forEach(e=>{e.style.backgroundImage=`url("${IMG[e.dataset.img]}")`});
document.body.dataset.v=new URLSearchParams(location.search).get('v')||'d';
