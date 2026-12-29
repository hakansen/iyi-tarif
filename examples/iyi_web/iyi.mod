module github.com/hakansen/iyi-tarif-example

require github.com/sdogruyol/iyi-web v0.9.1 as web
require github.com/hakansen/iyi-tarif v0.2.0

# Your project does not need this line, it takes Tarif from the folder above.
replace github.com/hakansen/iyi-tarif => ../..
