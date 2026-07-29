// app/layout.tsx
<body className="min-h-screen bg-background font-sans antialiased">
  <ThemeProvider defaultTheme="light" enableSystem={false}>
    <AuthProvider>
      <CountryProvider>
        <ToastProvider>
          <div className="relative flex min-h-screen flex-col">
            {/* Header */}
            <Header />
            
            {/* ✅ FIXED: Added pt-16 (64px) to account for fixed header */}
            <main id="main-content" className="flex-1 pt-16 md:pt-20">
              {children}
            </main>
            
            <Footer />
          </div>
        </ToastProvider>
      </CountryProvider>
    </AuthProvider>
  </ThemeProvider>
</body>