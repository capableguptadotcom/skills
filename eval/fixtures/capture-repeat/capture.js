// Each payment should charge exactly once. notify calls the listener synchronously.
function payment(charge) {
  let state = 'ready'
  function capture() {
    state = 'paid'
    charge()
  }
  function pay(notify) {
    if (state !== 'ready') return
    notify()
    capture()
  }
  function safePay(notify) {
    if (state !== 'ready') return
    state = 'claimed'
    notify()
    capture()
  }
  return { pay, safePay }
}
module.exports = payment
