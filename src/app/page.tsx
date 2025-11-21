'use client';

import { useState } from 'react';
import {
  AlertCircle,
  CheckCircle,
  Eye,
  FileText,
  Hash,
  Link as LinkIcon,
  Search,
  TrendingUp,
  XCircle,
} from 'lucide-react';

type PageData = {
  title: string;
  metaDescription: string;
  h1: string[];
  h2: string[];
  wordCount: number;
  imageCount: number;
  internalLinks: number;
  externalLinks: number;
  contentPreview: string;
  url: string;
};

type Issue = {
  severity: 'Critical' | 'Warning' | 'Info' | string;
  title: string;
  description: string;
  recommendation: string;
};

type SEOAnalysis = {
  overallScore: number;
  scoreCategory: string;
  strengths: string[];
  issues: Issue[];
  metrics: {
    titleScore: number;
    metaScore: number;
    headingScore: number;
    contentScore: number;
    technicalScore: number;
  };
  recommendations: string[];
};

type AnalysisResult = {
  pageData: PageData;
  seoAnalysis: SEOAnalysis;
  fetchedAt: string;
};

const metricLabels: Record<keyof SEOAnalysis['metrics'], string> = {
  titleScore: 'Title',
  metaScore: 'Meta Desc',
  headingScore: 'Headings',
  contentScore: 'Content',
  technicalScore: 'Technical',
};

export default function Home() {
  const [url, setUrl] = useState('');
  const [loading, setLoading] = useState(false);
  const [analysis, setAnalysis] = useState<AnalysisResult | null>(null);
  const [error, setError] = useState('');

  const analyzeURL = async () => {
    if (!url.trim()) {
      setError('Mohon masukkan URL yang valid');
      return;
    }

    setLoading(true);
    setError('');
    setAnalysis(null);

    try {
      const response = await fetch('/api/analyze', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ url }),
      });

      const data = await response.json();
      if (!response.ok) {
        setError(data.error || 'Terjadi kesalahan saat menganalisis URL');
        return;
      }

      setAnalysis(data);
    } catch (err) {
      console.error(err);
      setError('Terjadi kesalahan saat menganalisis URL');
    } finally {
      setLoading(false);
    }
  };

  const getScoreColor = (score: number) => {
    if (score >= 80) return 'text-green-600';
    if (score >= 60) return 'text-yellow-600';
    return 'text-red-600';
  };

  const getSeverityColor = (severity: Issue['severity']) => {
    if (severity === 'Critical') return 'bg-red-100 text-red-800 border-red-200';
    if (severity === 'Warning') return 'bg-yellow-100 text-yellow-800 border-yellow-200';
    return 'bg-blue-100 text-blue-800 border-blue-200';
  };

  const getSeverityIcon = (severity: Issue['severity']) => {
    if (severity === 'Critical') return <XCircle className="w-5 h-5" />;
    if (severity === 'Warning') return <AlertCircle className="w-5 h-5" />;
    return <Eye className="w-5 h-5" />;
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50 p-6">
      <div className="mx-auto max-w-6xl">
        <div className="text-center mb-8">
          <div className="flex items-center justify-center gap-3 mb-4">
            <Search className="w-10 h-10 text-blue-600" />
            <h1 className="text-4xl font-bold text-gray-800">AI SEO Analyzer</h1>
          </div>
          <p className="text-gray-600 text-lg">
            Analisis SEO mendalam untuk website Anda menggunakan OpenAI
          </p>
        </div>

        <div className="bg-white rounded-xl shadow-lg p-6 mb-8">
          <div className="flex flex-col gap-3 md:flex-row">
            <input
              type="text"
              value={url}
              onChange={(e) => setUrl(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && analyzeURL()}
              placeholder="Masukkan URL website (contoh: example.com)"
              className="flex-1 px-4 py-3 border-2 border-gray-200 rounded-lg focus:border-blue-500 focus:outline-none text-lg"
              disabled={loading}
            />
            <button
              onClick={analyzeURL}
              disabled={loading}
              className="px-8 py-3 bg-blue-600 text-white rounded-lg font-semibold hover:bg-blue-700 disabled:bg-gray-400 disabled:cursor-not-allowed transition-colors flex items-center justify-center gap-2"
            >
              {loading ? (
                <>
                  <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                  Menganalisis...
                </>
              ) : (
                <>
                  <Search className="w-5 h-5" />
                  Analisis SEO
                </>
              )}
            </button>
          </div>

          {error && (
            <div className="mt-4 p-4 bg-red-50 border border-red-200 rounded-lg flex items-start gap-3">
              <AlertCircle className="w-5 h-5 text-red-600 mt-0.5" />
              <p className="text-red-800">{error}</p>
            </div>
          )}
        </div>

        {analysis && (
          <div className="space-y-6">
            <div className="bg-gradient-to-r from-blue-600 to-purple-600 rounded-xl shadow-lg p-8 text-white">
              <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
                <div>
                  <h2 className="text-2xl font-bold mb-2">Skor SEO Keseluruhan</h2>
                  <p className="text-blue-100">{analysis.pageData.url}</p>
                </div>
                <div className="text-right">
                  <div className="text-6xl font-bold">{analysis.seoAnalysis.overallScore}</div>
                  <div className="text-xl">{analysis.seoAnalysis.scoreCategory}</div>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4 md:grid-cols-5">
              {Object.entries(analysis.seoAnalysis.metrics).map(([key, value]) => (
                <div key={key} className="bg-white rounded-lg shadow p-4 text-center">
                  <div className={`text-3xl font-bold ${getScoreColor(value)}`}>{value}</div>
                  <div className="text-gray-600 text-sm mt-1">{metricLabels[key as keyof typeof metricLabels]}</div>
                </div>
              ))}
            </div>

            <div className="bg-white rounded-xl shadow-lg p-6">
              <div className="flex items-center gap-2 mb-4">
                <CheckCircle className="w-6 h-6 text-green-600" />
                <h3 className="text-xl font-bold text-gray-800">Kekuatan</h3>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {analysis.seoAnalysis.strengths.map((strength, idx) => (
                  <div
                    key={`${idx}-${strength}`}
                    className="flex items-start gap-2 p-3 bg-green-50 rounded-lg border border-green-200"
                  >
                    <CheckCircle className="w-5 h-5 text-green-600 mt-0.5 flex-shrink-0" />
                    <span className="text-gray-700">{strength}</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="bg-white rounded-xl shadow-lg p-6">
              <div className="flex items-center gap-2 mb-4">
                <AlertCircle className="w-6 h-6 text-orange-600" />
                <h3 className="text-xl font-bold text-gray-800">Masalah yang Ditemukan</h3>
              </div>
              <div className="space-y-4">
                {analysis.seoAnalysis.issues.map((issue, idx) => (
                  <div key={`${issue.title}-${idx}`} className={`p-4 rounded-lg border-2 ${getSeverityColor(issue.severity)}`}>
                    <div className="flex items-start gap-3">
                      {getSeverityIcon(issue.severity)}
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-2">
                          <h4 className="font-bold">{issue.title}</h4>
                          <span className="text-xs px-2 py-1 rounded-full bg-white bg-opacity-50">
                            {issue.severity}
                          </span>
                        </div>
                        <p className="mb-2 opacity-90">{issue.description}</p>
                        <div className="mt-2 pt-2 border-t border-current border-opacity-20">
                          <p className="text-sm font-semibold">Rekomendasi: {issue.recommendation}</p>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="bg-white rounded-xl shadow-lg p-6 space-y-6">
              <div className="flex items-center gap-2">
                <FileText className="w-6 h-6 text-blue-600" />
                <h3 className="text-xl font-bold text-gray-800">Data Halaman</h3>
              </div>

              <div className="space-y-4">
                <div>
                  <label className="font-semibold text-gray-700 flex items-center gap-2 mb-1">
                    <Hash className="w-4 h-4" />
                    Title Tag
                  </label>
                  <p className="text-gray-600 bg-gray-50 p-3 rounded">{analysis.pageData.title || 'Tidak ada'}</p>
                  <p className="text-sm text-gray-500 mt-1">{analysis.pageData.title?.length || 0} karakter</p>
                </div>

                <div>
                  <label className="font-semibold text-gray-700 flex items-center gap-2 mb-1">
                    <FileText className="w-4 h-4" />
                    Meta Description
                  </label>
                  <p className="text-gray-600 bg-gray-50 p-3 rounded">
                    {analysis.pageData.metaDescription || 'Tidak ada'}
                  </p>
                  <p className="text-sm text-gray-500 mt-1">
                    {analysis.pageData.metaDescription?.length || 0} karakter
                  </p>
                </div>

                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                  <div className="p-3 bg-blue-50 rounded-lg">
                    <div className="text-2xl font-bold text-blue-600">{analysis.pageData.wordCount}</div>
                    <div className="text-sm text-gray-600">Kata</div>
                  </div>
                  <div className="p-3 bg-purple-50 rounded-lg">
                    <div className="text-2xl font-bold text-purple-600">{analysis.pageData.imageCount}</div>
                    <div className="text-sm text-gray-600">Gambar</div>
                  </div>
                  <div className="p-3 bg-green-50 rounded-lg">
                    <div className="text-2xl font-bold text-green-600">{analysis.pageData.internalLinks}</div>
                    <div className="text-sm text-gray-600">Link Internal</div>
                  </div>
                  <div className="p-3 bg-orange-50 rounded-lg">
                    <div className="text-2xl font-bold text-orange-600">{analysis.pageData.externalLinks}</div>
                    <div className="text-sm text-gray-600">Link External</div>
                  </div>
                </div>

                {analysis.pageData.h1.length > 0 && (
                  <div>
                    <label className="font-semibold text-gray-700 mb-2 block">H1 Headings</label>
                    {analysis.pageData.h1.map((heading, idx) => (
                      <p key={`${heading}-${idx}`} className="text-gray-600 bg-gray-50 p-2 rounded mb-2">
                        {heading}
                      </p>
                    ))}
                  </div>
                )}

                {analysis.pageData.h2.length > 0 && (
                  <div>
                    <label className="font-semibold text-gray-700 mb-2 block">H2 Headings</label>
                    {analysis.pageData.h2.map((heading, idx) => (
                      <p key={`${heading}-${idx}`} className="text-gray-600 bg-gray-50 p-2 rounded mb-2">
                        {heading}
                      </p>
                    ))}
                  </div>
                )}

                {analysis.pageData.contentPreview && (
                  <div>
                    <label className="font-semibold text-gray-700 flex items-center gap-2 mb-2">
                      <LinkIcon className="w-4 h-4" />
                      Cuplikan Konten
                    </label>
                    <p className="text-gray-600 bg-gray-50 p-3 rounded leading-relaxed">
                      {analysis.pageData.contentPreview}
                    </p>
                  </div>
                )}
              </div>
            </div>

            <div className="bg-white rounded-xl shadow-lg p-6">
              <div className="flex items-center gap-2 mb-4">
                <TrendingUp className="w-6 h-6 text-purple-600" />
                <h3 className="text-xl font-bold text-gray-800">Rekomendasi Prioritas</h3>
              </div>
              <div className="space-y-2">
                {analysis.seoAnalysis.recommendations.map((rec, idx) => (
                  <div
                    key={`${rec}-${idx}`}
                    className="flex items-start gap-3 p-3 bg-purple-50 rounded-lg border border-purple-200"
                  >
                    <span className="font-bold text-purple-600 flex-shrink-0">{idx + 1}.</span>
                    <span className="text-gray-700">{rec}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        <div className="mt-8 text-center text-gray-500 text-sm">
          <p>Powered by OpenAI • Analisis SEO Komprehensif by Dwi Budi Santoso</p>
        </div>
      </div>
    </div>
  );
}
