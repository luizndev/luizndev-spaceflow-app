import {
  INTEGRATION_SERVICES,
  resetServices,
} from '../../support/test-services'

export default function globalSetup() {
  resetServices(INTEGRATION_SERVICES)
}
