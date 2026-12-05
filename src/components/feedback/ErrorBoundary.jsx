import { Component } from 'react'

export default class ErrorBoundary extends Component {
  constructor(props) {
    super(props)
    this.state = { hasError: false }
  }

  static getDerivedStateFromError() {
    return { hasError: true }
  }

  componentDidCatch(error, info) {
    this.props.onError?.(error, info)
  }

  handleReset = () => {
    this.setState({ hasError: false })
    this.props.onReset?.()
  }

  render() {
    if (this.state.hasError) {
      return (
        <main className="error-screen">
          <div className="error-panel">
            <span className="eyebrow">Something went wrong</span>
            <h1>We hit an unexpected problem.</h1>
            <p>Your work has not necessarily been lost. Try loading this view again.</p>
            <button className="button button--primary" type="button" onClick={this.handleReset}>Try again</button>
          </div>
        </main>
      )
    }
    return this.props.children
  }
}
