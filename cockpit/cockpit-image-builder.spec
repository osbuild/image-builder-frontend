Name:           cockpit-image-builder
Version:        120
Release:        1%{?dist}
Summary:        Image builder plugin for Cockpit

License:        Apache-2.0
URL:            http://osbuild.org/
Source0:        https://github.com/osbuild/image-builder-frontend/releases/download/v%{version}/%{name}-%{version}.tar.gz

Obsoletes:      cockpit-composer < 54
Provides:       cockpit-composer = %{version}-%{release}

BuildArch:      noarch
BuildRequires:  gettext
BuildRequires:  libappstream-glib
BuildRequires:  make
BuildRequires:  /usr/bin/node
BuildRequires:  npm
# for _tmpfilesdir macro
BuildRequires:  systemd-rpm-macros

Requires:       cockpit
Requires:       cockpit-files
Requires:       image-builder >= 76.0.0

Recommends:     cockpit-machines

%description
The image-builder-frontend generates custom images suitable for
deploying systems or uploading to the cloud. It integrates into Cockpit
as a frontend for osbuild.

%prep
%setup -q -n %{name}

%build
%if "%{_host_cpu}" == "riscv64"
if grep -q '^mmu[[:space:]]*:[[:space:]]*sv39' /proc/cpuinfo; then
    # Sv39 leaves too little address space for V8's 8 GiB Wasm reservations
    NODE_ENV=production node --disable-wasm-trap-handler --wasm-max-mem-pages=4096 \
        node_modules/.bin/webpack --config cockpit/webpack.config.ts
else
    NODE_ENV=production npm run build:cockpit
fi
%else
NODE_ENV=production npm run build:cockpit
%endif

%install
%make_install PREFIX=/usr
# drop source maps, they are large and just for debugging
find %{buildroot}%{_datadir}/cockpit/ -name '*.map' | xargs --no-run-if-empty rm --verbose

install -m 0755 -vd %{buildroot}%{_tmpfilesdir}
install -m 0644 -vp cockpit/tmpfiles.d/cockpit-image-builder.conf %{buildroot}%{_tmpfilesdir}/cockpit-image-builder.conf

%check
appstream-util validate-relax --nonet %{buildroot}/%{_datadir}/metainfo/*

%files
%doc cockpit/README.md
%license LICENSE
%{_datadir}/cockpit/cockpit-image-builder
%{_datadir}/metainfo/*
%{_tmpfilesdir}/cockpit-image-builder.conf
%ghost %attr(0700, root, root) %dir /var/cache/cockpit-image-builder
%ghost %attr(0700, root, root) %dir /var/lib/cockpit-image-builder

%changelog
# the changelog is distribution-specific, therefore there's just one entry
# to make rpmlint happy.

* Mon Jan 13 2025 Image Builder team <osbuilders@redhat.com> - 0-1
- The changelog was added to the rpm spec file.
