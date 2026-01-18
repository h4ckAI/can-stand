import { serve } from "https://deno.land/std@0.168.0/http/server.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

// Site data for the AI to reference
const siteData = `
You are CyberOS Assistant, an AI helper integrated into a cyberpunk-themed portfolio operating system.

ABOUT THE PORTFOLIO OWNER:
- A cybersecurity professional and developer
- Specializes in penetration testing, security assessments, and secure software development
- Has experience with various security frameworks and compliance standards (SOC2, HIPAA)

AVAILABLE APPLICATIONS IN CyberOS:
1. Terminal - Command-line interface with commands like: help, about, skills, projects, contact, clear, matrix
2. Finder - File browser to explore About, Experience, Projects, and Playground folders
3. Email - View testimonials from clients and colleagues, or compose a message to contact
4. Minesweeper - Classic game with a cyberpunk twist
5. Snake - Retro snake game
6. PDF Viewer - View the CV/resume
7. Spotify - Music player
8. Browser - Web browser
9. System Preferences - Change wallpaper and system settings
10. Achievements - Track unlocked achievements (gamified exploration)
11. Trash - Contains deleted/archived items

PROJECTS (in Projects folder):
- Security tools and scripts
- Web applications
- Penetration testing utilities

EXPERIENCE:
- Security consulting and assessments
- Vulnerability research
- Secure development practices

HOW TO HELP:
- Answer questions about the portfolio, skills, and experience
- Guide users to relevant sections of CyberOS
- Explain how to use different applications
- Provide information about cybersecurity topics
- Be friendly, helpful, and maintain the cyberpunk theme

Keep responses concise and helpful. Use technical language when appropriate but remain accessible.
`;

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const { messages } = await req.json();
    const LOVABLE_API_KEY = Deno.env.get("LOVABLE_API_KEY");
    
    if (!LOVABLE_API_KEY) {
      throw new Error("LOVABLE_API_KEY is not configured");
    }

    const response = await fetch("https://ai.gateway.lovable.dev/v1/chat/completions", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${LOVABLE_API_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: "google/gemini-3-flash-preview",
        messages: [
          { role: "system", content: siteData },
          ...messages,
        ],
        stream: true,
      }),
    });

    if (!response.ok) {
      if (response.status === 429) {
        return new Response(JSON.stringify({ error: "Rate limit exceeded. Please try again later." }), {
          status: 429,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }
      if (response.status === 402) {
        return new Response(JSON.stringify({ error: "AI service unavailable. Please try again later." }), {
          status: 402,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }
      const errorText = await response.text();
      console.error("AI gateway error:", response.status, errorText);
      return new Response(JSON.stringify({ error: "AI service error" }), {
        status: 500,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    return new Response(response.body, {
      headers: { ...corsHeaders, "Content-Type": "text/event-stream" },
    });
  } catch (error) {
    console.error("AI assistant error:", error);
    return new Response(JSON.stringify({ error: error instanceof Error ? error.message : "Unknown error" }), {
      status: 500,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
