const scenes=[...document.querySelectorAll('main>svg:not(#layer)')],grid=[0, 4.363636363636363, 8.727272727272727, 15.927272727272726, 20.892789968652036, 25.858307210031345, 30.823824451410655]

for(const sc of scenes)for(const text of sc.querySelectorAll('text')){
 const family=text.getAttribute('font-family')||''
 if(family.includes('REMERound')&&consistentFont(text.textContent,S)===F)text.setAttribute('font-family',F)
}
scenes[0].lastElementChild.insertAdjacentHTML('beforebegin',creditLine())
