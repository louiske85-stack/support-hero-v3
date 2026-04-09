import React from 'react';


export default function Header({ user, title }) {
  return (
    <header className="h-12 bg-white border-b border-slate-200/60 flex items-center px-4 lg:px-6" role="banner">
      <h1 className="text-lg font-semibold text-slate-900 truncate">{title}</h1>
    </header>
  );
}