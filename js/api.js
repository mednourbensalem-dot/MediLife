(function () {
  var config = window.MEDILIFE_CONFIG || {};
  var base = config.apiUrl || '';
  var TOKEN_KEY = 'ml.token';

  function getToken() {
    try {
      return sessionStorage.getItem(TOKEN_KEY) || '';
    } catch (error) {
      return '';
    }
  }

  function setToken(token) {
    try {
      if (token) sessionStorage.setItem(TOKEN_KEY, token);
      else sessionStorage.removeItem(TOKEN_KEY);
    } catch (error) {}
  }

  async function request(path, options) {
    var opts = options || {};
    var headers = {};

    if (opts.body !== undefined) {
      headers['Content-Type'] = 'application/json';
    }

    var token = getToken();

    if (token && opts.auth !== false) {
      headers.Authorization = 'Bearer ' + token;
    }

    var response;

    try {
      response = await fetch(base + path, {
        method: opts.method || 'GET',
        headers: headers,
        body: opts.body !== undefined ? JSON.stringify(opts.body) : undefined
      });
    } catch (error) {
      throw new Error('Cannot reach the MediLife API. Check the API URL.');
    }

    var data = {};

    try {
      data = await response.json();
    } catch (error) {}

    if (!response.ok) {
      var apiError = new Error(data.message || 'Request failed');
      apiError.status = response.status;
      apiError.data = data;

      if (response.status === 401 && opts.auth !== false) {
        setToken('');
      }

      throw apiError;
    }

    return data;
  }

  async function login(email, password) {
    var data = await request('/api/auth/login', {
      method: 'POST',
      auth: false,
      body: { email: email, password: password }
    });

    setToken(data.token);
    return data;
  }

  async function register(name, email, password) {
    return request('/api/auth/register', {
      method: 'POST',
      auth: false,
      body: { name: name, email: email, password: password }
    });
  }

  async function me() {
    return request('/api/users/me');
  }

  async function listUsers() {
    return request('/api/users');
  }

  async function createUser(payload) {
    return request('/api/users', {
      method: 'POST',
      body: payload
    });
  }

  async function setRole(id, role) {
    return request('/api/users/' + encodeURIComponent(id) + '/role', {
      method: 'PATCH',
      body: { role: role }
    });
  }

  async function setActive(id, active) {
    return request('/api/users/' + encodeURIComponent(id) + '/active', {
      method: 'PATCH',
      body: { active: active }
    });
  }

  function logout() {
    setToken('');
  }

  window.MediLifeAPI = {
    TOKEN_KEY: TOKEN_KEY,
    configured: Boolean(base) || location.protocol.indexOf('http') === 0,
    token: getToken,
    login: login,
    register: register,
    me: me,
    listUsers: listUsers,
    createUser: createUser,
    setRole: setRole,
    setActive: setActive,
    logout: logout
  };
})();
