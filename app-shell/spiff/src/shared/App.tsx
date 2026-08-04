import React, { Suspense } from "react"
import { Redirect, Route, Switch } from "react-router-dom"
import { PreApp } from "./pre_app/PreApp"
import { LoadingScreen } from "./pre_app/components/LoadingScreen"
import { MainHeaderTopBar } from "./main_header/MainHeaderTopBar"
import { CommissionsDashboard } from "scenes/commissions/CommissionsDashboard"
import { TeamsScene } from "scenes/teams/TeamsScene"
import { PlansScene } from "scenes/plans/PlansScene"
import { QuotasScene } from "scenes/quotas/QuotasScene"
import { DocumentsScene } from "scenes/documents/DocumentsScene"
import styles from "./App.module.scss"

const Placeholder = ({ title }: { title: string }) => (
  <div className={styles.placeholder}>
    <h1>{title}</h1>
    <p>Coming soon.</p>
  </div>
)

export const App = () => (
  <Suspense fallback={<LoadingScreen />}>
    <PreApp>
      <div className={styles.shell}>
        <MainHeaderTopBar />
        <main className={styles.main}>
          <Switch>
            <Route exact path="/" render={() => <Redirect to="/commissions" />} />
            <Route path="/commissions" component={CommissionsDashboard} />
            <Route path="/teams" component={TeamsScene} />
            <Route path="/plans" component={PlansScene} />
            <Route path="/quotas" component={QuotasScene} />
            <Route path="/documents" component={DocumentsScene} />
            <Route path="/data_sources" render={() => <Placeholder title="Data Sources" />} />
            <Route path="/reporting" render={() => <Placeholder title="Reporting" />} />
            <Route path="/admin" render={() => <Placeholder title="Admin" />} />
            <Route render={() => <Redirect to="/commissions" />} />
          </Switch>
        </main>
      </div>
    </PreApp>
  </Suspense>
)
