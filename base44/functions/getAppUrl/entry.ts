Deno.serve(async (req) => {
  try {
    const appUrl = Deno.env.get('APP_URL');
    
    return Response.json({ 
      appUrl: appUrl || null 
    });
  } catch (error) {
    return Response.json({ 
      error: error.message 
    }, { status: 500 });
  }
});