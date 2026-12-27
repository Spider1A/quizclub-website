const table = document.querySelector('#latest-scores-table');

if (table) {
  const body = table.tBodies[0];
  const filter = document.querySelector('#medal-filter');
  const search = document.querySelector('#player-search');
  const sortButton = document.querySelector('#sort-total');
  const count = document.querySelector('#player-count');
  const rows = Array.from(body.rows);
  const emptyRow = document.createElement('tr');
  emptyRow.className = 'no-player-results';
  emptyRow.hidden = true;
  const emptyCell = document.createElement('td');
  emptyCell.colSpan = 5;
  emptyCell.textContent = 'Geen spelers gevonden.';
  emptyRow.appendChild(emptyCell);
  body.appendChild(emptyRow);

  rows.forEach((row, index) => {
    row.dataset.originalIndex = String(index);
  });

  function applyControls() {
    const showMedalists = filter.value === 'medal';
    const query = search.value.trim().toLocaleLowerCase();
    let visible = 0;

    for (const row of rows) {
      const hasMedal = row.cells[4].textContent.trim() !== '';
      const playerName = row.cells[0].textContent.trim().toLocaleLowerCase();
      const matches = (!showMedalists || hasMedal) && playerName.includes(query);
      row.hidden = !matches;
      if (matches) visible++;
    }

    count.textContent = `${visible} spelers weergegeven`;
    emptyRow.hidden = visible !== 0;
  }

  filter.addEventListener('change', applyControls);
  search.addEventListener('input', applyControls);
  sortButton.addEventListener('click', () => {
    rows.sort((a, b) => {
      const totalDifference = Number(a.cells[3].textContent) - Number(b.cells[3].textContent);
      return totalDifference || Number(a.dataset.originalIndex) - Number(b.dataset.originalIndex);
    });
    for (const row of rows) body.appendChild(row);
    applyControls();
  });

  applyControls();
}
