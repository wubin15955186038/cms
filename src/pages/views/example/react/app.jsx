
import React from 'react';
import ReactDOM from 'react-dom';



import { BrowserRouter, Route } from 'react-router-dom'
 
const PrimaryLayout = () => (
  <div className="primary-layout">
    <header>
      Our React Router 4 App
    </header>
    <main>
      <Route path="/example/react/" component={HomePage} />
      <Route path="/example/react/users" component={UsersPage} />
    </main>
  </div>
)
 
const HomePage =() => <div>Home Page</div>
const UsersPage = () => <div>Users Page</div>
 
const App = () => (
  <BrowserRouter>
    <PrimaryLayout />
  </BrowserRouter>
)
 
ReactDOM.render(<App />, document.getElementById('app'))

