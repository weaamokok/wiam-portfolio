// The website cards. The list lives in content/websites.js.

import { websiteArt } from '../art/website-art.js';
import { websites } from '../content/websites.js';

const websiteCard = ({ title, kind, about, art, url, link }) => `<a class="website-card" href="${url}">
  <div class="website-thumb"><svg viewBox="0 0 400 340" preserveAspectRatio="xMidYMid slice" aria-hidden="true">${websiteArt[art]}</svg></div>
  <div>
    <h3>${title}</h3>
    <p><span class="website-kind">${kind}</span> · ${about}</p>
    <span class="website-link">${link}</span>
  </div>
</a>`;

export function showWebsites(grid) {
  grid.innerHTML = websites.map(websiteCard).join('');
}
