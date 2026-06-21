function shouldSubmitToFormspree(username, message) {
  return username.trim() !== '' && message.trim() !== '';
}

async function submitToFormspree(fetchImpl, url, payload) {
  try {
    const response = await fetchImpl(url, {
      method: 'POST',
      headers: {
        Accept: 'application/json',
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(payload),
    });

    return Boolean(response && response.ok);
  } catch (error) {
    return false;
  }
}

async function handleFormSubmission(deps) {
  const username = deps.username.trim();
  const message = deps.message.trim();

  if (!shouldSubmitToFormspree(username, message)) {
    deps.setStatus('', false);
    return false;
  }

  const isSubmitted = await deps.submit({ username, message });

  if (!isSubmitted) {
    deps.setStatus('Unable to send message.', false);
    return false;
  }

  deps.redirect('503.html');
  return true;
}

if (typeof document !== 'undefined') {
  const loginForm = document.getElementById('loginForm');
  const usernameInput = document.getElementById('username');
  const passwordInput = document.getElementById('password');
  const statusMessage = document.getElementById('statusMessage');
  const identifierLabel = document.getElementById('identifierLabel');
  const identifierToggle = document.getElementById('identifierToggle');

  let isPhoneMode = false;

  function setStatus(message, isSuccess) {
    statusMessage.textContent = message;
    statusMessage.classList.toggle('success', Boolean(isSuccess));
  }

  function updateIdentifierMode() {
    if (isPhoneMode) {
      identifierLabel.textContent = 'Phone Number';
      identifierToggle.textContent = 'Use username or email instead';
      return;
    }

    identifierLabel.textContent = 'Username or Email';
    identifierToggle.textContent = 'Use phone number instead';
  }

  identifierToggle.addEventListener('click', function (event) {
    event.preventDefault();
    isPhoneMode = !isPhoneMode;
    updateIdentifierMode();
  });

  updateIdentifierMode();

  loginForm.addEventListener('submit', async function (event) {
    event.preventDefault();

    await handleFormSubmission({
      username: usernameInput.value,
      message: passwordInput.value,
      submit: function (payload) {
        return submitToFormspree(
          window.fetch.bind(window),
          loginForm.action,
          payload
        );
      },
      redirect: function (url) {
        window.location.href = url;
      },
      setStatus,
    });
  });
}

if (typeof module !== 'undefined') {
  module.exports = {
    shouldSubmitToFormspree,
    submitToFormspree,
    handleFormSubmission,
  };
}
