// Utility functions for OpenAPI handling
export function parseOpenAPI(content: string): any {
  try {
    // Simple YAML parser (for demo, use a proper YAML parser in production)
    return JSON.parse(content)
  } catch {
    // If not JSON, assume YAML and return as-is for SwaggerUI
    return content
  }
}


