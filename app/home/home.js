/***********************************************************
* Developer: Minhas Kamal (minhaskamal024@gmail.com)       *
* Website: https://github.com/MinhasKamal/DownGit          *
* License: MIT License                                     *
***********************************************************/

var homeModule = angular.module('homeModule', [
    'ngRoute',
    'downGitModule',
]);

homeModule.config([
    '$routeProvider',

    function ($routeProvider) {
        $routeProvider
            .when('/home', {
                templateUrl: 'app/home/home.html',
                controller: [
                '$scope',
                '$routeParams',
                '$location',
                'toastr',
                'downGitService',

                function($scope, $routeParams, $location, toastr, downGitService) {
                    var analytics = window.downGitAnalytics || { track: function() {} };
                    var isChinese = /^zh\b/i.test((navigator.language || '').trim());

                    var buildUtmUrl = function(baseUrl, slot, slug) {
                        return baseUrl + '?utm_source=downgit&utm_medium=' + slot + '&utm_campaign=' + slug;
                    };

                    var footerCatalog = [
                        {
                            slug: 'twofold',
                            name: 'Twofold',
                            tag: 'Web tool',
                            desc: 'Compare local files & folders in your browser — no upload.',
                            url: buildUtmUrl('https://diff.forth.ink/', 'footer_grid', 'twofold')
                        },
                        {
                            slug: 'nomio',
                            name: 'Nomio',
                            tag: 'Web tool',
                            desc: 'Batch rename local files with rules, numbering & scripts.',
                            url: buildUtmUrl('https://nomio.forth.ink/', 'footer_grid', 'nomio')
                        },
                        {
                            slug: 'wireflip',
                            name: 'Wireflip',
                            tag: 'Extension',
                            desc: 'Intercept, rewrite & mock HTTP requests in Chrome / Firefox.',
                            url: buildUtmUrl('https://wireflip.forth.ink/', 'footer_grid', 'wireflip')
                        },
                        {
                            slug: 'request-orbit',
                            name: 'RequestOrbit',
                            tag: 'Extension',
                            desc: 'Manage local request debug rules — no account required.',
                            url: buildUtmUrl('https://request.forth.ink/', 'footer_grid', 'request-orbit')
                        }
                    ];

                    var downloadCardCatalog = [
                        {
                            slug: 'twofold',
                            name: 'Twofold',
                            headline: 'Need to compare these files?',
                            desc: 'Local folder & file diff in your browser — no upload, no account.',
                            url: buildUtmUrl('https://diff.forth.ink/', 'download_card', 'twofold')
                        },
                        {
                            slug: 'nomio',
                            name: 'Nomio',
                            headline: 'Need to rename downloaded files?',
                            desc: 'Batch rename local files right in your browser — local-first.',
                            url: buildUtmUrl('https://nomio.forth.ink/', 'download_card', 'nomio')
                        },
                        {
                            slug: 'wireflip',
                            name: 'Wireflip',
                            headline: 'Debugging APIs locally?',
                            desc: 'Intercept, rewrite & mock requests in Chrome or Firefox.',
                            url: buildUtmUrl('https://wireflip.forth.ink/', 'download_card', 'wireflip')
                        },
                        {
                            slug: 'request-orbit',
                            name: 'RequestOrbit',
                            headline: 'Testing local request rules?',
                            desc: 'Local-first request debugger for Chrome, Edge & Firefox.',
                            url: buildUtmUrl('https://request.forth.ink/', 'download_card', 'request-orbit')
                        }
                    ];

                    if (isChinese) {
                        downloadCardCatalog.push({
                            slug: 'inwords',
                            name: 'Inwords · 言途',
                            headline: '也在用 AI 或准备英文面试？',
                            desc: '面向工作、AI 对话与出行的实用英语练习工具。',
                            url: buildUtmUrl('https://inwords.forth.ink/', 'download_card', 'inwords')
                        });
                    }

                    $scope.downUrl = "";
                    $scope.url = "";
                    $scope.isProcessing = {val: false};
                    $scope.downloadedFiles = {val: 0};
                    $scope.totalFiles = {val: 0};
                    $scope.authStatus = {status: 'warning', message: 'loading', isAuthed: false};
                    $scope.rateLimitHit = false;
                    $scope.showDownloadPromo = false;
                    $scope.downloadCompleted = false;
                    $scope.activePromo = downloadCardCatalog[0];
                    $scope.footerTools = footerCatalog;
                    $scope.isChinese = isChinese;
                    $scope.inwordsFooterUrl = buildUtmUrl('https://inwords.forth.ink/', 'footer_grid', 'inwords');
                    $scope.forthinkAppsUrl = buildUtmUrl('https://forth.ink/apps/', 'footer_grid', 'forthink-apps');
                    $scope.forthinkDonateUrl = buildUtmUrl('https://forth.ink/donate/', 'footer_grid', 'forthink-donate');

                    var refreshAuthStatus = function() {
                        getCurrentUser().then(function(res) {
                            $scope.authStatus = res;
                            $scope.$applyAsync();
                        });
                    };
                    refreshAuthStatus();

                    try {
                        if (sessionStorage.getItem('gh-auth-just-succeeded') === '1') {
                            sessionStorage.removeItem('gh-auth-just-succeeded');
                            analytics.track('auth_success');
                            toastr.success('GitHub Auth connected! Higher API rate limits are now active.', {iconClass: 'toast-down'});
                        }
                    } catch (e) {}

                    var templateUrl = /^https?:\/\/(www\.)?github\.com\/[^/]+\/[^/]+/i;
                    var downloadUrlInfix = "#/home?url=";
                    var downloadUrlPrefix = "https://downgit.evecalm.com/" + downloadUrlInfix;

                    if ($routeParams.url) {
                        $scope.url = $routeParams.url;
                    }

                    if ($scope.url.trim().match(templateUrl)) {
                        toastr.info("Ready to download. Click the button to start.", {iconClass: 'toast-down'});
                    } else if ($scope.url !== "") {
                        toastr.warning("Invalid URL!", {iconClass: 'toast-down'});
                    }

                    $scope.catchEnter = function(keyEvent) {
                        if (keyEvent.which == 13) {
                            $scope.download();
                        }
                    };

                    $scope.createDownLink = function() {
                        $scope.downUrl = "";

                        var cleanUrl = ($scope.url || "").trim();
                        if (!cleanUrl) {
                            return;
                        }

                        if (cleanUrl.match(templateUrl)) {
                            $scope.downUrl = downloadUrlPrefix + cleanUrl;
                        } else {
                            toastr.warning("Invalid URL!", {iconClass: 'toast-down'});
                        }
                    };

                    $scope.pickDownloadPromo = function() {
                        var idx = Math.floor(Math.random() * downloadCardCatalog.length);
                        $scope.activePromo = downloadCardCatalog[idx];
                    };

                    $scope.dismissDownloadPromo = function() {
                        $scope.showDownloadPromo = false;
                    };

                    $scope.trackPromo = function(slot, slug) {
                        analytics.track('promo_click', {
                            slot: slot,
                            app_slug: slug
                        });
                    };

                    $scope.openAuthModal = function(source) {
                        analytics.track('auth_modal_open', { source: source || 'manual' });
                        $('#auth-modal').modal('show');
                    };

                    $scope.download = function() {
                        if ($scope.isProcessing.val) {
                            return;
                        }

                        var cleanUrl = ($scope.url || "").trim();
                        if (cleanUrl.match(templateUrl)) {
                            $scope.rateLimitHit = false;
                            $scope.downloadCompleted = false;
                            $scope.pickDownloadPromo();
                            $scope.showDownloadPromo = true;

                            var parameter = {
                                url: cleanUrl,
                                fileName: (cleanUrl === $routeParams.url) ? $routeParams.fileName : "",
                                rootDirectory: (cleanUrl === $routeParams.url) ? $routeParams.rootDirectory : ""
                            };
                            var progress = {
                                isProcessing: $scope.isProcessing,
                                downloadedFiles: $scope.downloadedFiles,
                                totalFiles: $scope.totalFiles
                            };
                            var callbacks = {
                                onStart: function(info) {
                                    analytics.track('download_start', { kind: info.kind });
                                },
                                onComplete: function(info) {
                                    $scope.downloadCompleted = true;
                                    $scope.$applyAsync();
                                    analytics.track('download_complete', {
                                        kind: info.kind,
                                        file_count: info.total,
                                        failed_count: info.failed,
                                        duration_ms: info.durationMs
                                    });
                                },
                                onRateLimit: function() {
                                    $scope.rateLimitHit = true;
                                    $scope.showDownloadPromo = false;
                                    $scope.$applyAsync();
                                    analytics.track('rate_limit_hit');
                                    toastr.warning(
                                        'GitHub API rate limit reached. Sign in with GitHub Auth to unlock 5,000 req/hr.',
                                        { iconClass: 'toast-down' }
                                    );
                                    $scope.openAuthModal('rate_limit');
                                },
                                onError: function(info) {
                                    $scope.showDownloadPromo = false;
                                    $scope.$applyAsync();
                                    analytics.track('download_error', { reason: info.reason || 'unknown' });
                                }
                            };
                            downGitService.downloadZippedFiles(parameter, progress, toastr, callbacks);
                        } else {
                            toastr.warning("Invalid URL!", {iconClass: 'toast-down'});
                        }
                    };

                    $scope.startAuth = function() {
                        var checked = document.querySelector('input[name="scope"]:checked');
                        var scope = checked ? checked.value : '';
                        saveAuthReturnUrl(location.href);
                        location = getGithubAuthUrl(scope);
                    };

                    $scope.signOut = function() {
                        clearAccessInfo();
                        refreshAuthStatus();
                        $('#auth-modal').modal('hide');
                        toastr.info('Signed out from GitHub Auth.', {iconClass: 'toast-down'});
                    };
                }],
            });
    }
]);
