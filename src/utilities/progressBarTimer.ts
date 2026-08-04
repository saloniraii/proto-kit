export const startProgressBar = (maxTime: number) => {
  const progressBar = document.getElementById("top-stripe")

  if (progressBar) {
    progressBar.style.transition = "none"
    progressBar.style.width = "0"
    // causes the following styles to apply _after_ the ones above
    setTimeout(() => {
      progressBar.style.transition = `width ${maxTime}s`
      progressBar.style.width = "95%"
    }, 0)
  }
}

export const updateProgressBar = (completionPercentage: number) => {
  const progressBar = document.getElementById("top-stripe")
  if (progressBar) {
    progressBar.style.width = `${completionPercentage}%`
  }
}

export const finishProgressBar = () => {
  const progressBar = document.getElementById("top-stripe")

  if (progressBar) {
    progressBar.style.transition = "width .5s"
    progressBar.style.width = "100%"
  }
}
