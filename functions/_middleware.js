export async function onRequest({request,next}){
 const response=await next();
 if(new URL(request.url).pathname.startsWith('/api/'))response.headers.set('Cache-Control','no-store');
 return response;
}
