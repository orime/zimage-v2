/**
 * EdgeOne Pages Edge Function
 * 代理 ModelScope API 请求以解决 CORS 问题
 */

// 处理所有 HTTP 方法
export async function onRequest({ request, params, env }) {
  // 获取路径参数
  const pathParam = params.path || [];
  const targetPath = Array.isArray(pathParam) ? pathParam.join('/') : pathParam;
  
  // 拼接目标 URL
  const url = new URL(request.url);
  const targetUrl = `https://api-inference.modelscope.cn/${targetPath}${url.search}`;

  console.log(`[EdgeOne Proxy] ${request.method} -> ${targetUrl}`);

  // 处理 OPTIONS 预检请求
  if (request.method === 'OPTIONS') {
    return new Response(null, {
      status: 204,
      headers: {
        'Access-Control-Allow-Origin': '*',
        'Access-Control-Allow-Methods': 'GET, POST, PUT, DELETE, OPTIONS',
        'Access-Control-Allow-Headers': '*',
        'Access-Control-Max-Age': '86400',
      }
    });
  }

  try {
    // 复制请求头
    const headers = new Headers();
    for (const [key, value] of request.headers) {
      // 跳过不应转发的头
      if (['host', 'connection', 'content-length'].includes(key.toLowerCase())) {
        continue;
      }
      headers.set(key, value);
    }
    
    // 确保 Content-Type
    if (request.method !== 'GET' && request.method !== 'HEAD') {
      headers.set('Content-Type', 'application/json');
    }

    // 获取请求体
    let body = null;
    if (request.method !== 'GET' && request.method !== 'HEAD') {
      body = await request.text();
    }

    // 发起代理请求
    const response = await fetch(targetUrl, {
      method: request.method,
      headers: headers,
      body: body,
    });

    console.log(`[EdgeOne Proxy] Response: ${response.status}`);

    // 构建响应
    const responseHeaders = new Headers(response.headers);
    responseHeaders.set('Access-Control-Allow-Origin', '*');
    responseHeaders.set('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS');
    responseHeaders.set('Access-Control-Allow-Headers', '*');

    return new Response(response.body, {
      status: response.status,
      statusText: response.statusText,
      headers: responseHeaders
    });

  } catch (error) {
    console.error('[EdgeOne Proxy] Error:', error);
    
    return new Response(JSON.stringify({
      error: 'Proxy Request Failed',
      message: error.message,
      target: targetUrl
    }), {
      status: 500,
      headers: {
        'Content-Type': 'application/json',
        'Access-Control-Allow-Origin': '*'
      }
    });
  }
}
