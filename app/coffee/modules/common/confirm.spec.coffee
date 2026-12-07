###
# This source code is licensed under the terms of the
# GNU Affero General Public License found in the LICENSE file in
# the root directory of this source tree.
#
# Copyright (c) 2021-present Kaleidos INC
###

describe "$tgConfirm - ask() message rendering", ->
    $provide = null
    $tgConfirm = null
    mocks = {}
    $bodyEl = null

    _mockLightboxService = ->
        mocks.lightboxService = {
            open: sinon.spy()
            close: sinon.spy()
            closeAll: sinon.spy()
            getLightboxOpen: sinon.stub().returns([])
        }

        $provide.value "lightboxService", mocks.lightboxService

    _mocks = ->
        module (_$provide_) ->
            $provide = _$provide_
            _mockLightboxService()
            return null

    _inject = ->
        inject (_$tgConfirm_) ->
            $tgConfirm = _$tgConfirm_

    _setupDom = ->
        $bodyEl = angular.element("body")
        # Minimal structure for .lightbox-generic-ask used by ConfirmService
        html = """
        <div class="lightbox lightbox-generic-ask">
            <form>
                <h2 class="title"></h2>
                <p>
                    <span class="subtitle"></span>
                    <span class="message"></span>
                </p>
                <div class="options">
                    <button class="btn-link btn-cancel js-cancel"><span>Cancel</span></button>
                    <button class="btn-small js-confirm"><span>Accept</span></button>
                </div>
            </form>
        </div>
        """
        $bodyEl.append(html)

    _cleanupDom = ->
        angular.element('.lightbox-generic-ask').remove()

    beforeEach ->
        module "ngSanitize"
        module "taigaCommon"
        _mocks()
        _inject()
        _setupDom()

    afterEach ->
        _cleanupDom()

    it "renders the message as sanitized HTML (e.g. strong is an element, not literal)", ->
        message = 'Are you sure you want to unlink <strong>Design the homepage</strong>?'

        # Call ask to trigger DOM rendering
        $tgConfirm.ask('Title', 'Subtitle', message)

        $msg = angular.element('.lightbox-generic-ask .message')

        # Strong element should be present
        expect($msg.find('strong').length).to.equal(1)
        expect($msg.text()).to.contain('Design the homepage')

        # Ensure it didn't escape the tags
        expect($msg.html()).to.contain('<strong>Design the homepage</strong>')
        expect($msg.html()).to.not.contain('&lt;strong&gt;')
