import { E2E_SERVICES, resetServices } from '../../support/test-services'

export default function globalSetup() {
  resetServices(E2E_SERVICES)
}
