// All results come from the same finite catalogue as the published JSON.
;(() => {
  const box = document.getElementById('mask-study')
  const designs = JSON.parse(box.querySelector('script').textContent)
  const masks = [...box.querySelectorAll('select')]
  const result = box.querySelector('output')
  function update() {
    const key = masks
      .map((s) => s.value)
      .sort()
      .join()
    const d = designs.find((d) => d.masks.join() === key)
    if (!d) {
      result.textContent = 'A repeated question adds no information. Choose three different masks.'
      return
    }
    const size = Math.abs(d.determinant)
    const formula = d.decoder
      ?.map((row, i) => {
        const coeffs = masks.map((s) => row[d.masks.indexOf(s.value)])
        return (
          'XYZ'[i] +
          ' = ' +
          coeffs
            .map((v, j) => (v ? (v < 0 ? '− ' : '+ ') + 'abc'[j] : ''))
            .filter(Boolean)
            .join(' ')
            .replace(/^\+ /, '')
        )
      })
      .join('     ')
    result.textContent =
      size === 1
        ? 'Works over every additive group.\n' + formula
        : (size
            ? 'Works over the integers, but loses a common shift of order two.'
            : 'Dependent questions, even over the integers.') +
          '\nModulo 2, responses ' +
          d.hidden +
          ' and 000 give identical readings.'
  }
  for (const s of masks) s.addEventListener('change', update)
  box.querySelector('button').addEventListener('click', () => {
    masks[0].value = '110'
    masks[1].value = '101'
    masks[2].value = '111'
    update()
  })
  update()
})()
