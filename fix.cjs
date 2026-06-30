const fs = require('fs');
let code = fs.readFileSync('src/WorldCupPool.jsx', 'utf8');

// Fix WorldCupPool closing tags
code = code.replace(
`    </div>
  </div>
  );
}`,
`    </div>
  );
}`
);

// Fix Rules closing tags (it needs an extra </div>)
code = code.replace(
`      </Card>
    </div>
  );
}`,
`      </Card>
    </div>
    </div>
  );
}`
);

fs.writeFileSync('src/WorldCupPool.jsx', code);
