// Next.js runs register() once when the website server starts.
// Used to start the hourly scheduler for Rafael's daily and Monday emails.
export async function register() {
  if (process.env.NEXT_RUNTIME === 'nodejs' && process.env.NODE_ENV === 'production') {
    const { startScheduler } = await import('./app/lib/automation/scheduler')
    startScheduler()
  }
}
