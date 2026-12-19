// scope could specified to repo to download private repo
//  or only public repo are available
function getGithubAuthUrl(scope) {
  const authUrl = 'https://github.com/login/oauth/authorize'
  const params = new URLSearchParams()
  const query = {
    client_id: 'b377427312560921a071',
    redirect_uri: 'https://downgit.evecalm.com/auth.html',
    scope: scope,
    state: getRandomState()
  };
  Object.keys(query).forEach(key => {
    params.append(key, query[key])
  })
  return authUrl + '?' + params.toString()
}

function getRandomState() {
  const key = 'sunny-' + Math.random().toString(36).slice(2)
  localStorage.setItem('gh-salt', key)
  return key
}

function saveAuthReturnUrl(url) {
  try {
    sessionStorage.setItem('gh-auth-return-url', url || location.href)
  } catch (e) {
    // ignore storage errors in private mode
  }
}

function clearAccessInfo() {
  try {
    localStorage.removeItem('gh-acc')
  } catch (e) {
    // ignore storage errors
  }
}

/** return {access_token, token_type, scope}  */
function getAccessInfo () { 
  const acc = localStorage.getItem('gh-acc')
  if (!acc) return null
  try {
    return JSON.parse(atob(acc))
  } catch (e) {
    console.warn('Corrupted gh-acc in localStorage, clearing it.', e)
    clearAccessInfo()
    return null
  }
}

function getAccessToken () {
  const info = getAccessInfo()
  return info ? info.access_token : ''
}

function getCurrentUser() {
  const acc = getAccessInfo()
  if (!acc) return Promise.resolve({status: 'info', message: 'not auth yet', isAuthed: false})
  return fetch('https://api.github.com/user', {
    headers: {
      'Accept': 'application/json',
      'Authorization': `token ${acc.access_token}`
    }
  }).then(res => {
    if (res.status <= 304) return res.json();
    return false
  }).then(res => {
    if (!res) return {status: 'danger', message: 'auth expired', isAuthed: false, isExpired: true}
    return {
      status: 'success',
      message: `auth as ${res.login}: ${acc.scope ? 'public and private repos' : 'public repos only'}`,
      isAuthed: true
    }
  }).catch((err) => {
    console.warn(err)
    return {status: 'danger', message: 'network error', isAuthed: false}
  })
}
