import { Component } from 'react'

export default class ErrorBoundary extends Component {
  state = { hasError: false }

  static getDerivedStateFromError() {
    return { hasError: true }
  }

  componentDidCatch(error, info) {
    console.error(error, info)
  }

  render() {
    if (this.state.hasError) {
      return (
        <main className="grid min-h-screen place-items-center bg-[#f7f9fa] p-6 text-[#1f2429]">
          <div className="w-full max-w-md rounded-[18px] border border-[#edf1f4] bg-white p-8 text-center shadow-[0_20px_40px_rgba(15,30,45,.08)]">
            <p className="text-base font-medium">Something went wrong. Please reload the page.</p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="mt-4 h-11 cursor-pointer rounded-full border border-[#e3e6ea] bg-white px-5 text-sm font-medium text-[#1f2429] hover:bg-[#f7f9fa]"
            >
              Reload
            </button>
          </div>
        </main>
      )
    }
    return this.props.children
  }
}
