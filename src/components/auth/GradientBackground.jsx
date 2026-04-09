import React from 'react';

export default function GradientBackground() {
  return (
    <div className="absolute inset-0 bg-gradient-to-br from-violet-100 via-white to-fuchsia-100">
      
      {/* Animated Gradient Blobs */}
      <div className="absolute inset-0 overflow-hidden">
        
        {/* Blob 1 - Violet */}
        <div 
          className="absolute w-[600px] h-[600px] rounded-full opacity-60 blur-3xl animate-blob"
          style={{
            background: 'linear-gradient(135deg, #8b5cf6 0%, #a855f7 50%, #c084fc 100%)',
            top: '-10%',
            right: '-10%',
          }}
        />
        
        {/* Blob 2 - Pink/Fuchsia */}
        <div 
          className="absolute w-[500px] h-[500px] rounded-full opacity-50 blur-3xl animate-blob"
          style={{
            background: 'linear-gradient(135deg, #ec4899 0%, #f472b6 50%, #fb7185 100%)',
            bottom: '10%',
            right: '20%',
            animationDelay: '2s',
          }}
        />
        
        {/* Blob 3 - Blue */}
        <div 
          className="absolute w-[400px] h-[400px] rounded-full opacity-40 blur-3xl animate-blob"
          style={{
            background: 'linear-gradient(135deg, #3b82f6 0%, #60a5fa 50%, #93c5fd 100%)',
            top: '40%',
            right: '-5%',
            animationDelay: '4s',
          }}
        />
        
        {/* Blob 4 - Orange/Amber */}
        <div 
          className="absolute w-[350px] h-[350px] rounded-full opacity-50 blur-3xl animate-blob"
          style={{
            background: 'linear-gradient(135deg, #f59e0b 0%, #fbbf24 50%, #fcd34d 100%)',
            bottom: '-5%',
            right: '40%',
            animationDelay: '3s',
          }}
        />
        
      </div>
      
      {/* Subtle Grid Pattern */}
      <div 
        className="absolute inset-0 opacity-[0.03]"
        style={{
          backgroundImage: `url("data:image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='none' fill-rule='evenodd'%3E%3Cg fill='%23000000' fill-opacity='1'%3E%3Cpath d='M36 34v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm0-30V0h-2v4h-4v2h4v4h2V6h4V4h-4zM6 34v-4H4v4H0v2h4v4h2v-4h4v-2H6zM6 4V0H4v4H0v2h4v4h2V6h4V4H6z'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E")`,
        }}
      />
      
    </div>
  );
}