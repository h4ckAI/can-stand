import React from 'react';
import { Download, FileText, Mail, Globe, MapPin, Award, Briefcase, GraduationCap, Code } from 'lucide-react';

export function PDFViewer() {
  const handleDownload = () => {
    // In a real app, this would download an actual PDF
    alert('In production, this would download the actual CV PDF file.');
  };

  return (
    <div className="h-full flex flex-col bg-card">
      {/* Toolbar */}
      <div className="h-10 border-b border-border flex items-center justify-between px-4 bg-window-header">
        <div className="flex items-center gap-2 text-sm text-muted-foreground">
          <FileText className="w-4 h-4" />
          <span>cv.pdf</span>
        </div>
        <button
          onClick={handleDownload}
          className="flex items-center gap-2 px-3 py-1 bg-primary text-primary-foreground rounded text-sm hover:bg-primary/90 transition-colors"
        >
          <Download className="w-4 h-4" />
          Download
        </button>
      </div>

      {/* PDF Content (simulated) */}
      <div className="flex-1 overflow-auto p-8 bg-white text-gray-900">
        <div className="max-w-2xl mx-auto">
          {/* Header */}
          <div className="text-center mb-8 pb-6 border-b-2 border-gray-200">
            <h1 className="text-3xl font-bold text-gray-900 mb-2">SECURITY PROFESSIONAL</h1>
            <p className="text-lg text-gray-600 mb-4">Penetration Tester & Security Researcher</p>
            <div className="flex items-center justify-center gap-6 text-sm text-gray-500">
              <span className="flex items-center gap-1">
                <Mail className="w-4 h-4" /> contact@example.com
              </span>
              <span className="flex items-center gap-1">
                <Globe className="w-4 h-4" /> portfolio.dev
              </span>
              <span className="flex items-center gap-1">
                <MapPin className="w-4 h-4" /> Remote / Worldwide
              </span>
            </div>
          </div>

          {/* Summary */}
          <section className="mb-6">
            <h2 className="text-lg font-bold text-gray-900 mb-3 flex items-center gap-2">
              <Award className="w-5 h-5 text-cyan-600" /> PROFESSIONAL SUMMARY
            </h2>
            <p className="text-gray-700 leading-relaxed">
              Cybersecurity professional with 5+ years of experience in penetration testing, 
              vulnerability assessment, and security research. Proven track record of identifying 
              critical vulnerabilities and helping organizations strengthen their security posture. 
              Passionate about ethical hacking and continuous learning.
            </p>
          </section>

          {/* Experience */}
          <section className="mb-6">
            <h2 className="text-lg font-bold text-gray-900 mb-3 flex items-center gap-2">
              <Briefcase className="w-5 h-5 text-cyan-600" /> EXPERIENCE
            </h2>
            
            <div className="mb-4">
              <div className="flex justify-between items-start mb-1">
                <h3 className="font-semibold text-gray-900">Senior Security Engineer</h3>
                <span className="text-sm text-gray-500">2022 - Present</span>
              </div>
              <p className="text-cyan-700 text-sm mb-2">TechCorp Inc.</p>
              <ul className="text-sm text-gray-700 space-y-1 list-disc list-inside">
                <li>Lead red team exercises and penetration testing engagements</li>
                <li>Developed automated security testing tools reducing assessment time by 60%</li>
                <li>Mentored team of 5 junior security engineers</li>
              </ul>
            </div>

            <div className="mb-4">
              <div className="flex justify-between items-start mb-1">
                <h3 className="font-semibold text-gray-900">Penetration Tester</h3>
                <span className="text-sm text-gray-500">2020 - 2022</span>
              </div>
              <p className="text-cyan-700 text-sm mb-2">SecureDefense LLC</p>
              <ul className="text-sm text-gray-700 space-y-1 list-disc list-inside">
                <li>Conducted 100+ web application and network penetration tests</li>
                <li>Discovered and responsibly disclosed 15+ CVEs</li>
                <li>Developed custom exploitation tools for client engagements</li>
              </ul>
            </div>

            <div>
              <div className="flex justify-between items-start mb-1">
                <h3 className="font-semibold text-gray-900">Security Analyst</h3>
                <span className="text-sm text-gray-500">2018 - 2020</span>
              </div>
              <p className="text-cyan-700 text-sm mb-2">CyberGuard Solutions</p>
              <ul className="text-sm text-gray-700 space-y-1 list-disc list-inside">
                <li>Monitored and analyzed security events across enterprise infrastructure</li>
                <li>Performed vulnerability assessments and created remediation plans</li>
                <li>Contributed to incident response procedures and playbooks</li>
              </ul>
            </div>
          </section>

          {/* Skills */}
          <section className="mb-6">
            <h2 className="text-lg font-bold text-gray-900 mb-3 flex items-center gap-2">
              <Code className="w-5 h-5 text-cyan-600" /> TECHNICAL SKILLS
            </h2>
            <div className="grid grid-cols-2 gap-4 text-sm">
              <div>
                <h4 className="font-semibold text-gray-900 mb-1">Security Testing</h4>
                <p className="text-gray-600">Burp Suite, Metasploit, Nmap, Wireshark, SQLMap, OWASP ZAP</p>
              </div>
              <div>
                <h4 className="font-semibold text-gray-900 mb-1">Programming</h4>
                <p className="text-gray-600">Python, Go, JavaScript, Bash, SQL, C</p>
              </div>
              <div>
                <h4 className="font-semibold text-gray-900 mb-1">Cloud & Infrastructure</h4>
                <p className="text-gray-600">AWS, Azure, Docker, Kubernetes, Terraform</p>
              </div>
              <div>
                <h4 className="font-semibold text-gray-900 mb-1">Methodologies</h4>
                <p className="text-gray-600">OWASP, PTES, NIST, MITRE ATT&CK</p>
              </div>
            </div>
          </section>

          {/* Certifications */}
          <section className="mb-6">
            <h2 className="text-lg font-bold text-gray-900 mb-3 flex items-center gap-2">
              <GraduationCap className="w-5 h-5 text-cyan-600" /> CERTIFICATIONS
            </h2>
            <div className="flex flex-wrap gap-2">
              {['OSCP', 'OSWE', 'CEH', 'Security+', 'AWS Security'].map((cert) => (
                <span key={cert} className="px-3 py-1 bg-cyan-100 text-cyan-800 rounded-full text-sm font-medium">
                  {cert}
                </span>
              ))}
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}
