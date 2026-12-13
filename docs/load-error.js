// Register before the walk so a missing bundle also shows the retry link.
window.addEventListener('error', event => {
  const loading = document.getElementById('loading')
  if (loading.hidden || (event.target !== window && event.target.id !== 'walk')) return
  loading.querySelector('small').textContent = '3D-MODELLEN KUNNE IKKE ÅBNES'
  loading.querySelector(':scope > span').hidden = true
  loading.querySelector('p').innerHTML = 'Åbn siden i en browser med WebGL 2.<br><a href="">Prøv igen</a>'
}, true)
