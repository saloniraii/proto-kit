import "./styles/styles.scss"

import React from "react"
import ReactDOM from "react-dom"
import { Router } from "react-router-dom"
import { ApolloProvider } from "@apollo/client"
import { Provider as ReduxProvider } from "react-redux"
import store from "src/redux/Store"
import { client } from "utilities/apollo"
import history from "utilities/history"
import { initializeInstrumentation, handleO11yPageChange } from "utilities/o11y_instrumentation"
import { ErrorBoundary } from "shared/error_boundary/ErrorBoundary"
import { ErrorState } from "shared/error_boundary/ErrorState"
import { ScrollToTop } from "shared/scroll_to_top/ScrollToTop"
import { App } from "shared/App"
import "./i18n/i18n"

const pageChanged = () => handleO11yPageChange(window.location)

initializeInstrumentation()
history.listen(pageChanged)

ReactDOM.render(
  <ErrorBoundary FallbackComponent={ErrorState} context={{ boundaryLevel: "root" }}>
    <ApolloProvider client={client}>
      <ReduxProvider store={store}>
        <Router history={history}>
          <ScrollToTop>
            <App />
          </ScrollToTop>
        </Router>
      </ReduxProvider>
    </ApolloProvider>
  </ErrorBoundary>,
  document.getElementById("root"),
)
