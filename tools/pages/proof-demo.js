;(() => {
  const experiment = document.getElementById('experiment')
  const buttons = experiment.querySelectorAll('button')
  const graph = experiment.querySelector('svg')
  const full = graph.getAttribute('aria-label')
  for (const button of buttons)
    button.addEventListener('click', () => {
      const { budget, count } = button.dataset
      experiment.dataset.budget = budget
      for (const b of buttons) b.setAttribute('aria-pressed', String(b === button))
      for (const node of graph.querySelectorAll('g[data-min]'))
        node.classList.toggle('dim', Number(node.dataset.min) > Number(budget))
      const reached = budget === '2'
      experiment.querySelector('.path').hidden = !reached
      const message =
        count + ' of 20 reachable · ' + (reached ? 'Goal reached in 7 swaps' : 'Goal out of reach')
      experiment.querySelector('output').textContent = message
      graph.setAttribute('aria-label', reached ? full : message)
    })
  const params = new URLSearchParams(location.search)
  if (!location.hash && (params.has('q') || params.has('group')))
    document.getElementById('catalogue').scrollIntoView()
})()
