function printFolio(){
 const panels=[...document.querySelectorAll('.ledger,.folio-times details')].filter(x=>!x.open)
 panels.forEach(x=>x.open=true)
 window.print()
 panels.forEach(x=>x.open=false)
}
