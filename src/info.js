document.querySelectorAll('.acc-btn').forEach(btn=>{
  btn.addEventListener('click',()=>{
    const item=btn.closest('.acc-item'); const open=item.classList.contains('open');
    item.parentElement.querySelectorAll('.acc-item').forEach(i=>{ i.classList.remove('open'); i.querySelector('.acc-btn')?.setAttribute('aria-expanded','false'); });
    if(!open){ item.classList.add('open'); btn.setAttribute('aria-expanded','true'); }
  });
});
