const status = document.querySelector('[data-copy-status]')

if (navigator.clipboard) {
  for (const button of document.querySelectorAll<HTMLButtonElement>('[data-copy]')) {
    let timer: number | undefined
    button.hidden = false
    button.addEventListener('click', async () => {
      const quote = button.closest('figure')?.querySelector('blockquote')
      if (!quote) return
      let message = '已複製'
      try {
        await navigator.clipboard.writeText(quote.innerText.trim())
      } catch {
        message = '複製失敗'
      }
      button.textContent = message
      if (status) status.textContent = message
      window.clearTimeout(timer)
      timer = window.setTimeout(() => {
        button.textContent = '複製'
        if (status) status.textContent = ''
      }, 2000)
    })
  }
}

export {}
