export const tools = [
  {
    type: "function",
    function: {
      name: "readFile",
      description:
        "Reads the contents of a file at the given path and returns it as text.",
      parameters: {
        type: "object",
        properties: {
          path: { type: "string", description: "relative path to the file" },
        },
        required: ["path"],
      },
    },
  },
  {
    type: "function",
    function: {
      name: "listFiles",
      description: "Lists files in a given directory.",
      parameters: {
        type: "object",
        properties: {
          dir: {
            type: "string",
            description: "relative path to the directory, e.g. '.'",
          },
        },
        required: ["dir"],
      },
    },
  },
  {
    type: "function",
    function: {
      name: "searchFiles",
      description:
        "Searches for a keyword across files in a directory (recursively) and returns matching file paths with line numbers.",
      parameters: {
        type: "object",
        properties: {
          dir: {
            type: "string",
            description:
              "relative path to the directory to search in, e.g. '.'",
          },
          keyword: { type: "string", description: "the text to search for" },
        },
        required: ["dir", "keyword"],
      },
    },
  },
];
