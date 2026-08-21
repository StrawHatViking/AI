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
      name: "httpRequest",
      description:
        "Makes an HTTP request to a given URL and returns the response body as text.",
      parameters: {
        type: "object",
        properties: {
          url: { type: "string", description: "the full URL to request" },
          method: {
            type: "string",
            enum: ["GET", "POST", "PUT", "DELETE"],
            description: "HTTP method",
          },
        },
        required: ["url", "method"],
      },
    },
  },
];
