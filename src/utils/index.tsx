import { Platform } from 'react-native';
import { LocalGetHelper } from '../helper';

const HttpUtility = {
  getHeaders: async () => {
    var headers = new Headers();
    headers.append('Accept', 'application/json');
    headers.append('Content-Type', 'application/json');
    var accessToken: any = LocalGetHelper.loginKey();
    console.log('API Call - User Token:', accessToken);
    if (accessToken && accessToken !== "") {
      headers.append('Authorization', `Bearer ${accessToken}`);
    }
    return headers;
  },

  getFromHeaders: async () => {
    var headers = new Headers();
    headers.append('Accept', 'application/json');
    headers.append('Content-Type', Platform.OS === 'ios' ? 'application/json' : 'multipart/form-data',);
  
    return headers;
  },

  getHeadersAuth: async () => {
    var headers = {
      "Accept": "application/json",
      "Content-Type": "application/json",
    }
    return headers;
  },

  parseJSON: async (response: any, isStatus?: boolean) => {
    return await response.json();
  },

  checkRequest: async (response: any) => {
    if (response.status === 200) {
      return response;
    } else if (response.status == 408) {
      let error: any = new Error("Request Timeout");
      throw error;
    } else if (response.status == 500) {
      return response;
    } else if (response.status == 524 || response.status == 504) {
      return response;
    } else {
      return response;
    }
  },

  queryStringBuilder: (params: any) => {
    var query = '?'; let index = 0;
    for (var param in params) {
      index++;
      var value = params[param];
      if (index == 1) {
        query += param + '=' + value;
      } else {
        query += '&' + param + '=' + value;
      }
    }
    return query;
  },

  getRequest: async (uri: string, p0?: { headers: { Authorization: string; }; }) => {
    console.log('GET Request URL:', uri);
    var headers: any = await HttpUtility.getHeaders();
    return fetch(uri, { method: 'GET', headers })
      .then(HttpUtility.checkRequest)
      .then(HttpUtility.parseJSON)
      .then((response: any) => {
        console.log('GET Response:', uri, response);
        return response;
      });
  },

  postRequest: async (uri: string, content: any, isHeader = true, isStatus = false) => {
    console.log('POST Request URL:', uri);
    console.log('POST Payload:', content);
    var headers: any;
    var body = JSON.stringify(content);
    if (isHeader)
      headers = await HttpUtility.getHeaders();
    else
      headers = await HttpUtility.getHeadersAuth();

    return fetch(uri, { method: 'POST', headers, body })
      .then(HttpUtility.checkRequest)
      .then((response: any) => HttpUtility.parseJSON(response))
      .then((response: any) => {
        console.log('POST Response:', uri, response);
        return response;
      })
      .catch((error: any) => {
        console.error('POST Request Failed:', uri, error?.message || error);
        throw error;
      });
  },

  post: async (uri: string) => {
    console.log('POST (no body) Request URL:', uri);
    var headers: any = await HttpUtility.getHeaders();
    return fetch(uri, { method: 'POST', headers: headers })
      .then(HttpUtility.checkRequest)
      .then((response: any) => HttpUtility.parseJSON(response))
      .then((response: any) => {
        console.log('POST (no body) Response:', uri, response);
        return response;
      });
  },

  postFormRequest: async (uri: string, content: any, isStatus = false) => {
    console.log('POST Form Request URL:', uri);
    console.log('POST Form Payload:', content);
    var headers: any = await HttpUtility.getFromHeaders();
    return fetch(uri, { method: 'POST', headers: headers, body: content })
      .then(HttpUtility.checkRequest)
      .then((response: any) => HttpUtility.parseJSON(response))
      .then((response: any) => {
        console.log('POST Form Response:', uri, response);
        return response;
      });
  },

  putRequest: async (uri: string, content: object, token?: string, isStatus = false) => {
    console.log('PUT Request URL:', uri);
    console.log('PUT Payload:', content);
    const headers = await HttpUtility.getHeaders();
    const body = JSON.stringify(content);

    return fetch(uri, { method: 'PUT', headers, body })
      .then(HttpUtility.checkRequest)
      .then((response) => HttpUtility.parseJSON(response, isStatus))
      .then((response: any) => {
        console.log('PUT Response:', uri, response);
        return response;
      });
  },

  postFile: async (uri: string, content: any, isStatus = false) => {
    console.log('POST File Request URL:', uri);
    console.log('POST File Payload:', content);
    var headers = new Headers();
  
    headers.append('Accept', 'application/json');
    headers.append('Content-Type', 'multipart/form-data;');
    let options: any = { headers: headers, method: 'POST' };
    options.body = content;
    return fetch(uri, options)
      .then(HttpUtility.checkRequest)
      .then((response) => HttpUtility.parseJSON(response, isStatus))
      .then((response: any) => {
        console.log('POST File Response:', uri, response);
        return response;
      });
  },

  postMultipart: async (uri: string, formData: FormData) => {
    console.log('POST Multipart Request URL:', uri);
    console.log('POST Multipart Payload:', formData);
    const headers: any = await HttpUtility.getFromHeaders();
    const token = LocalGetHelper.loginKey();
    console.log('API Call (Multipart) - User Token:', token);
    if (token) headers.append('Authorization', `Bearer ${token}`);

    return fetch(uri, {
      method: 'POST',
      headers,
      body: formData,
    })
      .then(HttpUtility.checkRequest)
      .then(HttpUtility.parseJSON)
      .then((response: any) => {
        console.log('POST Multipart Response:', uri, response);
        return response;
      });
  },

  patchRequest: async (uri: string, content: any = {}, isHeader = true) => {
    console.log('PATCH Request URL:', uri);
    console.log('PATCH Payload:', content);
    let headers: any;
    let body = JSON.stringify(content);

    if (isHeader) {
      headers = await HttpUtility.getHeaders();
    } else {
      headers = await HttpUtility.getHeadersAuth();
    }

    return fetch(uri, { method: 'PATCH', headers, body })
      .then(HttpUtility.checkRequest)
      .then((response: any) => HttpUtility.parseJSON(response))
      .then((response: any) => {
        console.log('PATCH Response:', uri, response);
        return response;
      });
  },

  deleteRequest: async (uri: string, content: any = {}) => {
    console.log('DELETE Request URL:', uri);
    console.log('DELETE Payload:', content);
    const headers: any = await HttpUtility.getHeaders();
    const body = JSON.stringify(content);

    return fetch(uri, { method: 'DELETE', headers, body })
      .then(HttpUtility.checkRequest)
      .then((response: any) => HttpUtility.parseJSON(response))
      .then((response: any) => {
        console.log('DELETE Response:', uri, response);
        return response;
      });
  },

}

export default HttpUtility;