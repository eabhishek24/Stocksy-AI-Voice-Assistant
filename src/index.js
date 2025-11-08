import React from 'react';
import ReactDOM from 'react-dom/client';

import { BrowserRouter } from "react-router-dom";
import { NavBar, Footer } from "frontend";

import UserQuizPage from './components/UserQuiz';

const root = ReactDOM.createRoot(document.getElementById('root'));
root.render(
  <React.StrictMode>
    <BrowserRouter>
      <NavBar />
      <UserQuizPage />
      <Footer />
    </BrowserRouter>
  </React.StrictMode>
);
