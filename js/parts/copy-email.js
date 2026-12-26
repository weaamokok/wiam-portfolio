// The "Copy email" button.

const MESSAGE_TIME = 1800;

export function setUpCopyEmail(button, address) {
  const label = button.textContent;
  button.addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(address.textContent);
      button.textContent = 'Copied';
    } catch {
      button.textContent = 'Select the address to copy';
    }
    setTimeout(() => (button.textContent = label), MESSAGE_TIME);
  });
}
