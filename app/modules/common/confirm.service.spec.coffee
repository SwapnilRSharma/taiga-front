###
# This source code is licensed under the terms of the
# GNU Affero General Public License found in the LICENSE file in
# the root directory of this source tree.
#
# Copyright (c) 2021-present Kaleidos INC
###

describe "$tgConfirm service", ->
    provide = null
    $tgConfirm = null
    mocks = {}

    _mockLightboxService = () ->
        mocks.lightboxService = {
            open: sinon.stub()
            close: sinon.stub()
        }
        provide.value "lightboxService", mocks.lightboxService

    _mockLoading = () ->
        loader = ->
            return {
                target: -> loader
                start: -> loader
                finish: -> null
            }
        provide.value "$tgLoading", loader

    _mocks = () ->
        module ($provide) ->
            provide = $provide
            _mockLightboxService()
            _mockLoading()
            return null

    beforeEach ->
        module "taigaCommon"
        _mocks()

        # Ensure the generic ask lightbox structure exists in the DOM
        container = angular.element("""
            <div class='lightbox lightbox-generic-ask'>
                <form>
                    <h2 class='title'></h2>
                    <p>
                        <span class='subtitle'></span>
                        <span class='message'></span>
                    </p>
                    <div class='options'>
                        <button class='btn-link btn-cancel js-cancel'><span>Cancel</span></button>
                        <button class='btn-small js-confirm'><span>Accept</span></button>
                    </div>
                </form>
            </div>
        """)
        angular.element(document.body).append(container)

        inject (_$tgConfirm_) ->
            $tgConfirm = _$tgConfirm_

    afterEach ->
        # Clean up the injected DOM to avoid bleed between tests
        angular.element('.lightbox-generic-ask').remove()

    it "renders HTML in .message but keeps .subtitle as plain text", ->
        title = "Confirm"
        subtitle = "Plain <em>no html</em>"
        message = "Hello <strong>World</strong>"

        # Call ask to render the content and open the lightbox
        $tgConfirm.ask(title, subtitle, message)

        el = angular.element('.lightbox-generic-ask')
        expect(el.find('.title').text()).to.equal(title)

        # Subtitle should not interpret HTML
        expect(el.find('.subtitle').text()).to.equal(subtitle)
        expect(el.find('.subtitle em').length).to.equal(0)

        # Message should interpret HTML so <strong> is present
        expect(el.find('.message strong').length).to.equal(1)
        expect(el.find('.message strong').text()).to.equal('World')
